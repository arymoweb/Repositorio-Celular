// ============================================================
//  CONFIGURAÇÃO DOS VÍDEOS · Égide Joias de Fé
//  Troque aqui e rode de novo:  node egide-sorteio-natal/render.cjs
// ============================================================

// Dados gerais (aparecem nos vídeos)
const PERFIL = '@egidejoias';          // @ do Instagram (confira se é esse mesmo)
const RESULTADO = '24/12';             // dia em que o ganhador será anunciado
const SITE = 'egidejoias.com.br';
const VALOR_BRINDE = 'R$ 100';         // compra mínima para ganhar o brinco

// Joias disponíveis (PNG recortado em assets/joias/<id>.png)
// Para usar outra joia: recorte com ferramentas/recortar_joia.py e cadastre aqui.
const JOIAS = {
  'colar-espirito-santo-asas-abertas': { nome: 'Colar Pentecostes', detalhe: 'Banho de ouro 24k', preco: 'R$ 129,90', corrente: true },
  'colar-medalha-sao-miguel-arcanjo': { nome: 'Colar São Miguel Arcanjo', detalhe: 'Banho de ouro 24k', preco: 'R$ 159,90', corrente: true },
  'colar-ponto-de-luz-prata-925': { nome: 'Colar Ponto de Luz', detalhe: 'Prata 925', preco: 'R$ 149,90', corrente: true },
  'colar-fe-cravejado-zirconia': { nome: 'Colar Fé que Brilha', detalhe: 'Banho de ouro 24k', preco: 'R$ 129,90', corrente: true },
  'colar-cruz-cravejada-prata-925': { nome: 'Colar Cruz Radiante', detalhe: 'Prata 925', preco: 'R$ 149,90', corrente: true },
  'pulseira-nossa-senhora-espirito-santo-cruz': { nome: 'Pulseira Fé Inteira', detalhe: 'Banho de ouro 24k', preco: 'R$ 169,90' },
  'colar-sao-jorge': { nome: 'Colar São Jorge', detalhe: 'Banho de ouro 24k', preco: 'R$ 129,90' },
  'kit-fe-completa': { nome: 'Kit Fé Completa', detalhe: 'Banho de ouro 24k', preco: 'R$ 169,90' },
  'colar-crucifixo-prata-925-70cm': { nome: 'Colar Crucifixo', detalhe: 'Prata 925', preco: 'R$ 239,90', corrente: true },
  'brinco-coracao-ponto-de-luz-prata-925': { nome: 'Brinco Coração de Luz', detalhe: 'Prata 925', preco: 'R$ 49,90' },
  'brinco-cruz-luz-do-mundo-prata-925': { nome: 'Brinco Luz do Mundo', detalhe: 'Prata 925', preco: 'R$ 89,90' },
  'brinco-nossa-senhora-zirconias-azuis-prata-925': { nome: 'Brinco Manto de Maria', detalhe: 'Prata 925', preco: 'R$ 139,90' },
  'brinco-argolinha-medalha-sao-bento': { nome: 'Argolinha Bendita', detalhe: 'Banho de ouro 24k', preco: 'R$ 44,90' },
};

// Brinco mostrado como brinde (imagem ilustrativa)
const BRINCO_BRINDE = 'brinco-coracao-ponto-de-luz-prata-925';

// Lista de vídeos que o render.cjs gera (um MP4 para cada)
//   tipo 'sorteio': premio = id da joia sorteada
//   tipo 'brinde' : vitrine = joias que vão trocando na tela (todas acima do valor mínimo)
const VIDEOS = [
  { arquivo: 'sorteio-natal-colar-pentecostes', tipo: 'sorteio', premio: 'colar-espirito-santo-asas-abertas' },
  { arquivo: 'sorteio-natal-colar-sao-miguel', tipo: 'sorteio', premio: 'colar-medalha-sao-miguel-arcanjo' },
  { arquivo: 'sorteio-natal-colar-ponto-de-luz', tipo: 'sorteio', premio: 'colar-ponto-de-luz-prata-925' },
  {
    arquivo: 'brinde-brinco-inauguracao', tipo: 'brinde',
    vitrine: ['colar-fe-cravejado-zirconia', 'colar-medalha-sao-miguel-arcanjo', 'colar-cruz-cravejada-prata-925',
              'pulseira-nossa-senhora-espirito-santo-cruz', 'colar-espirito-santo-asas-abertas', 'kit-fe-completa'],
  },
];
