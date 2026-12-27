// Junta fontes, ilustrações, fotos e fichas em um único index.html.
// Uso: node cuidando-em-casa/pagina-de-vendas/montar.cjs   (depois de editar fonte.html ou trocar imagens)
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const R = path.join(__dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cec-'));
execFileSync('node', [path.join(R, 'organizador', 'gerar.cjs'), '--previa', tmp], { stdio: 'inherit' });
const { chromium } = require('playwright');
const b64 = (f) => fs.readFileSync(f).toString('base64');

(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  // reduz e converte para WebP usando o próprio navegador
  const webp = (arq, larg, q) => p.evaluate(async ([src, larg, q]) => {
    const i = new Image(); i.src = src; await i.decode();
    const c = document.createElement('canvas'); c.width = Math.min(larg, i.naturalWidth); c.height = Math.round(i.naturalHeight * c.width / i.naturalWidth);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', q);
  }, [`data:image/${/png$/.test(arq) ? 'png' : 'jpeg'};base64,${b64(arq)}`, larg, q]);
  const foto = (n) => ['jpg', 'png'].map((e) => path.join(R, 'imagens', `${n}.${e}`)).find(fs.existsSync);

  let h = fs.readFileSync(path.join(__dirname, 'fonte.html'), 'utf8');
  const fonte = (fam, peso, arq) => `@font-face{font-family:"${fam}";src:url(data:font/woff2;base64,${b64(path.join(R, 'organizador', 'fontes', arq))}) format("woff2");font-weight:${peso};font-display:swap}`;
  h = h.replace('{{FONTES}}', () => [fonte('Bree Serif', 400, 'bree-serif-400.woff2'), fonte('Nunito', 500, 'nunito-500.woff2'), fonte('Nunito', '700 800', 'nunito-800.woff2')].join('\n'));

  const folhas = [];
  for (const [n, pre, larg] of [['01', 'pg', 520], ['03', 'ex', 760], ['05', 'ex', 520], ['06', 'ex', 860], ['07', 'ex', 700], ['15', 'ex', 700]]) folhas.push(`.f${n}{background-image:url(${await webp(path.join(tmp, `${pre}-${n}.png`), larg, .72)})}`);
  h = h.replace('{{FOLHAS}}', () => folhas.join('\n'));

  const cenas = require('./cenas.cjs');
  const altFoto = {
    'hero': 'Mulher acordada de madrugada, preocupada, com a mão no peito',
    'dor-1': 'Mãos conferindo uma cartela de comprimidos sob a luz do abajur',
    'dor-2': 'Gaveta aberta e bagunçada, com papéis, caixas e cartelas de remédio misturados',
    'dor-3': 'Homem confuso, com a mão na cabeça, diante de caixas de remédio, e a mãe esperando ao fundo',
    'dor-4': 'Mulher no balcão do hospital procurando algo na bolsa enquanto a enfermeira espera a resposta',
    'dor-5': 'Mulher e a mãe idosa na consulta, sem lembrar o que perguntar ao médico',
  };
  for (const n of Object.keys(cenas)) {
    const f = foto(n), alt = altFoto[n];
    const v = f ? `<img alt="${alt}" src="${await webp(f, n === 'hero' ? 1000 : 760, .66)}">` : cenas[n];
    h = h.replace(`{{CENA:${n}}}`, () => v);
  }
  h = h.replace('{{GELADEIRA}}', '<div class="quadro geladeira"><div class="folha f03" role="img" aria-label="Ficha de emergência preenchida, presa na geladeira com um ímã"></div><div class="ima"></div></div>');
  const irmao = foto('resolucao-3'), filha = foto('resolucao-1');
  const fotoIrmao = irmao ? `<img alt="Irmão seguindo a ficha com calma, ao lado da mãe" src="${await webp(irmao, 860, .68)}">` : '';
  h = h.replace('{{IRMAO}}', () => `<div class="quadro q-sol${irmao ? ' foto' : ''}">${fotoIrmao}<div class="folha f15" role="img" aria-label="Página do substituto preenchida, com remédios, comida e o que acalma"></div></div>`);
  const fotoFilha = filha ? `<img class="larga" alt="Filha sorrindo com a pasta de fichas aberta, a mãe ao fundo na cozinha" src="${await webp(filha, 1100, .7)}">` : '';
  h = h.replace('{{FILHA}}', () => fotoFilha);

  const itens = [
    ['Como usar em 10 minutos', 'Você começa hoje, pelas cinco coisas que mais importam.'],
    ['Ficha de emergência', 'Uma página para a geladeira e para o hospital, com alergias em destaque.'],
    ['Perfil e histórico de saúde', 'A história que todo médico pergunta, pronta para mostrar.'],
    ['Lista completa de medicamentos', 'Nome, dose, horário e para que serve. Vai junto à farmácia e à consulta.'],
    ['Controle semanal de doses', 'Caixinhas de manhã, tarde e noite para saber o que já foi dado.'],
    ['Consultas e exames', 'As perguntas certas para levar e espaço para anotar as respostas.'],
    ['Rotina diária', 'O dia organizado do jeito que ela gosta, com quem faz o quê.'],
    ['Sinais de alerta', 'Quando ligar para o 192, quando ir no mesmo dia e o que dizer ao telefone.'],
    ['Gastos do mês', 'Tudo anotado para dividir com os irmãos sem discussão de memória.'],
    ['Contatos importantes', 'Emergência já impressa, e médico, farmácia e vizinho à mão.'],
    ['Documentos: onde ficam', 'Ninguém revira a casa atrás do cartão do SUS.'],
    ['Diário de ocorrências', 'Queda, febre, noite ruim: o que contar ao médico, com data e hora.'],
    ['Checklist da casa segura', 'Um passeio pela casa para achar o que pode causar tombo.'],
    ['Página para quem substitui você', 'Entregue ao irmão ou à cuidadora e vá descansar.'],
  ];
  let lis = '';
  for (let i = 0; i < itens.length; i++) lis += `<li><img alt="" width="92" height="130" src="${await webp(path.join(tmp, `pg-${String(i + 2).padStart(2, '0')}.png`), 210, .62)}"><div><b>${itens[i][0]}</b><span>${itens[i][1]}</span></div></li>`;
  h = h.replace('{{LISTA}}', () => lis);
  const sobra = h.match(/\{\{[A-Z:a-z0-9-]+\}\}/g); if (sobra) throw new Error('faltou preencher ' + sobra);
  fs.writeFileSync(path.join(__dirname, 'index.html'), h);
  await b.close(); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`index.html pronto: ${(h.length / 1024).toFixed(0)} KB`);
})();
