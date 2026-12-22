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


// Os 4 modelos (um MP4 9:16 e um 4:5 para cada). O vídeo da apresentadora é sempre o mesmo,
// inteiro e em tela cheia; cada modelo muda só as animações por cima.
const CRIATIVOS = [
  { arquivo: 'm1-produto-em-destaque', modelo: 'etiqueta', capa: 7.6 },
  { arquivo: 'm2-oferta-natal', modelo: 'oferta', capa: 8.6 },
  { arquivo: 'm3-detalhes-da-joia', modelo: 'detalhes', capa: 8.4 },
  { arquivo: 'm4-presente-com-significado', modelo: 'presente', capa: 1.6 },
];

// Linha opcional de aviso no rodapé (ex.: 'Imagens ilustrativas'). Deixe '' para não mostrar.
const AVISO_IA = '';
