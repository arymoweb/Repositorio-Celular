// ============================================================
//  CRIATIVOS META ADS · Égide Joias de Fé
//  Vídeo UGC: fonte/ugc-colar-pentecostes.mp4 (15 s, fala em português)
//  Troque textos e ofertas aqui e rode:  node egide-criativos-meta/render.cjs
// ============================================================

const SITE = 'egidejoias.com.br';
const PRODUTO = { nome: 'Colar Pentecostes', preco: 'R$ 129,90', detalhe: 'Banho de ouro 24k', img: '../egide-sorteio-natal/assets/joias/colar-espirito-santo-asas-abertas.png' };
const BRINCO_BRINDE = '../egide-sorteio-natal/assets/joias/brinco-coracao-ponto-de-luz-prata-925.png';
const OFERTA = {
  brinde: 'Ganhe um brinco de brinde',
  regra: 'nas compras acima de R$ 100',
  prazo: 'até 25/12',
  cupom: 'PRIMEIRA10',            // 10% OFF na 1ª compra (cupom que já está no site)
  frete: 'Frete grátis acima de R$ 250',
};

// Grupos de palavras da legenda (índices em PALAVRAS, de dados-video.js)
// e palavras em destaque (dourado).
const LEGENDA = {
  grupos: [[0], [1, 2, 3, 4], [5, 6, 7], [8, 9], [10, 11], [12, 13, 14, 15], [16, 17, 18], [19, 20, 21], [22, 23], [24, 25, 26], [27, 28, 29, 30]],
  destaque: [6, 7, 9, 13, 18, 21, 23, 26, 28],
  troca: { 30: 'aqui 👇', 9: 'lindas!' },
};

// Vitrine do modelo 3 (joias do site que aparecem depois do colar)
const VITRINE = [
  { nome: 'Colar Fé que Brilha', img: '../egide-sorteio-natal/assets/joias/colar-fe-cravejado-zirconia.png', corrente: true },
  { nome: 'Colar São Miguel Arcanjo', img: '../egide-sorteio-natal/assets/joias/colar-medalha-sao-miguel-arcanjo.png', corrente: true },
  { nome: 'Colar Cruz Radiante', img: '../egide-sorteio-natal/assets/joias/colar-cruz-cravejada-prata-925.png', corrente: true },
];

// Os 4 modelos (um MP4 9:16 e um 4:5 para cada)
const CRIATIVOS = [
  { arquivo: 'm1-ugc-nativo', modelo: 'nativo', capa: 6.6 },
  { arquivo: 'm2-oferta-natal', modelo: 'oferta', capa: 7.2 },
  { arquivo: 'm3-ugc-vitrine', modelo: 'hibrido', capa: 6.4 },
  { arquivo: 'm4-presente-com-significado', modelo: 'moldura', capa: 8.8 },
];

// O vídeo da apresentadora parece ter sido gerado por IA (nome do arquivo original).
// Uma linha discreta avisa isso no rodapé do vídeo. Deixe '' para não mostrar.
const AVISO_IA = 'Vídeo criado com inteligência artificial';
