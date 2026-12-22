// Estúdio Égide · cenas e prompts
// Cada cena vira um pedido em inglês (o modelo entende melhor). O começo é sempre o mesmo:
// manter a joia exatamente como na foto. Depois vem a cena e, no fim, as regras de realismo.
(function () {
  'use strict';

  const TIPOS = {
    colar: { nome: 'Colar', objeto: 'necklace', coisa: 'pendant' },
    brinco: { nome: 'Brinco', objeto: 'pair of earrings', coisa: 'earrings' },
    anel: { nome: 'Anel', objeto: 'ring', coisa: 'ring' },
    pulseira: { nome: 'Pulseira', objeto: 'bracelet', coisa: 'bracelet' },
    conjunto: { nome: 'Kit / conjunto', objeto: 'jewelry set', coisa: 'jewelry pieces' },
  };

  const METAIS = {
    foto: { nome: 'Como na foto', txt: '' },
    ouro: { nome: 'Dourado (ouro 24k)', txt: 'The metal is warm 24k gold-plated yellow gold with a polished shine.' },
    prata: { nome: 'Prata 925', txt: 'The metal is bright polished sterling silver 925.' },
    rose: { nome: 'Ouro rosé', txt: 'The metal is rose gold plated.' },
  };

  const PELES = {
    clara: { nome: 'Clara', txt: 'fair skin' },
    morena: { nome: 'Morena', txt: 'warm light-brown skin' },
    parda: { nome: 'Parda', txt: 'golden-brown skin' },
    negra: { nome: 'Negra', txt: 'deep brown skin' },
  };

  const ROUPAS = {
    preta: { nome: 'Blusa preta', txt: 'a simple black V-neck blouse' },
    off: { nome: 'Seda off-white', txt: 'an off-white silk blouse' },
    bege: { nome: 'Tricô bege', txt: 'a soft beige knit top' },
    ombro: { nome: 'Ombro de fora', txt: 'an elegant off-the-shoulder black top' },
  };

  // onde a joia fica no corpo e o enquadramento (sem rosto inteiro: parece mais foto de loja e menos IA)
  const NO_CORPO = {
    colar: (p) => `${p} wearing the necklace, the pendant resting on her skin just below the collarbones; close-up crop from her lips down to the upper chest`,
    brinco: (p) => `${p} wearing the earrings; close-up of her ear and jawline in three-quarter profile, hair tucked behind the ear so the earring is fully visible`,
    anel: (p) => `the ring worn on the ring finger of ${p}; close-up of an elegant, relaxed hand with natural short nails and nude polish`,
    pulseira: (p) => `the bracelet worn on the wrist of ${p}; close-up of the wrist and a relaxed hand with natural nails`,
    conjunto: (p) => `${p} wearing the jewelry set; close-up crop from her ear down to the upper chest so every piece is visible`,
  };

  // como a peça fica apoiada numa superfície
  const POUSADA = {
    colar: 'the necklace laid elegantly in a soft curve with the pendant centered',
    brinco: 'the pair of earrings placed neatly side by side',
    anel: 'the ring standing upright',
    pulseira: 'the bracelet laid in a soft loop',
    conjunto: 'the jewelry pieces arranged neatly together',
  };

  const CENAS = {
    estudio: {
      nome: 'Estúdio',
      dica: 'Foto de catálogo, só a joia.',
      lista: {
        branco: { nome: 'Fundo branco', cor: '#ffffff', txt: (j) => `${POUSADA[j]} on a seamless pure white background, soft natural shadow underneath, high-end e-commerce packshot, centered, macro lens` },
        bege: { nome: 'Bege Égide', cor: '#F3EADB', txt: (j) => `${POUSADA[j]} on a warm beige linen surface, soft window light from the left, gentle shadow, minimal and elegant` },
        marmore: { nome: 'Mármore', cor: '#e9e7e3', txt: (j) => `${POUSADA[j]} on polished white Carrara marble with subtle grey veins, soft reflection, bright and clean light` },
        veludo: { nome: 'Veludo azul', cor: '#0E1A2B', txt: (j) => `${POUSADA[j]} on deep navy blue velvet, soft spotlight, rich golden highlights, luxurious and dramatic` },
        pedra: { nome: 'Pedra e sombra', cor: '#cfc6b8', txt: (j) => `${POUSADA[j]} on a light travertine stone block, crisp sunlight with soft leaf shadows, editorial still life` },
        espelho: { nome: 'Reflexo', cor: '#d9d4cc', txt: (j) => `${POUSADA[j]} on a glossy cream surface with a clear soft reflection below it, studio light, premium look` },
      },
    },
    modelo: {
      nome: 'Com modelo',
      dica: 'A joia no corpo, recorte de catálogo.',
      lista: {
        estudio: { nome: 'Fundo liso', cor: '#E3D6BF', txt: 'Plain warm beige studio backdrop, soft diffused light.' },
        casa: { nome: 'Casa', cor: '#b99f7f', txt: 'Softly blurred cozy home interior in the background, warm window light from the side.' },
        externa: { nome: 'Ao ar livre', cor: '#9aa679', txt: 'Softly blurred garden in the background, golden-hour sunlight.' },
        igreja: { nome: 'Igreja', cor: '#8a6a4a', txt: 'Softly blurred church interior in the background with warm candle light, peaceful atmosphere.' },
      },
    },
    lifestyle: {
      nome: 'Lifestyle',
      dica: 'Cenas de presente, fé e Natal.',
      lista: {
        presente: { nome: 'Caixinha de presente', cor: '#FBF7EF', txt: (j) => `${POUSADA[j]} inside an open cream jewelry gift box with a navy blue base, held by a woman's hands with natural nails, warm blurred Christmas lights in the background` },
        biblia: { nome: 'Sobre a Bíblia', cor: '#d8c6a3', txt: (j) => `${POUSADA[j]} resting on the open pages of a Bible next to a wooden rosary, soft morning window light, serene` },
        natal: { nome: 'Natal', cor: '#7a2230', txt: (j) => `${POUSADA[j]} on a cream linen surface with pine branches, small golden ornaments and warm bokeh lights, festive and elegant` },
        flores: { nome: 'Flores secas', cor: '#e8dccb', txt: (j) => `${POUSADA[j]} on a beige surface beside dried flowers, soft natural light and delicate shadows` },
        mao: { nome: 'Na palma da mão', cor: '#e2c3a8', txt: (j) => `the ${TIPOS[j].objeto} resting in the open palm of a woman's hand, natural nails, soft natural light, blurred neutral background` },
      },
    },
  };

  const FIDELIDADE = (j) =>
    `Use the ${TIPOS[j].objeto} from the reference image exactly as it is: same design, shape, proportions, metal color and finish, the same stones in the same positions and the same chain. Do not redesign, simplify, mirror or add anything to it.`;

  const REALISMO = {
    produto: 'Photorealistic product photograph, sharp focus on the jewelry, true-to-life metal reflections, natural colors. No text, no logo, no watermark, no other jewelry.',
    pessoa: 'Photorealistic real photograph, natural skin texture with visible pores and fine details, natural makeup, soft natural light, shallow depth of field, sharp focus on the jewelry. No beauty filter, no plastic skin. No text, no logo, no watermark, no other jewelry.',
  };

  // monta o pedido final a partir das escolhas da tela
  function montar(o) {
    const j = TIPOS[o.tipo] ? o.tipo : 'colar';
    const partes = [FIDELIDADE(j)];
    if (o.detalhe) partes.push('The second reference image is a close-up of the same piece: use it for the exact details of the pendant and stones.');
    if (METAIS[o.metal] && METAIS[o.metal].txt) partes.push(METAIS[o.metal].txt);
    if (o.grupo === 'modelo') {
      const pessoa = `a Brazilian ${o.homem ? 'man' : 'woman'} with ${PELES[o.pele]?.txt || PELES.morena.txt}` +
        (j === 'colar' || j === 'conjunto' ? ` dressed in ${ROUPAS[o.roupa]?.txt || ROUPAS.preta.txt},` : '');
      partes.push(`Scene: ${NO_CORPO[j](pessoa)}. ${CENAS.modelo.lista[o.cena]?.txt || CENAS.modelo.lista.estudio.txt}`);
      partes.push(REALISMO.pessoa);
    } else {
      const g = CENAS[o.grupo] || CENAS.estudio;
      const c = g.lista[o.cena] || Object.values(g.lista)[0];
      partes.push(`Scene: ${c.txt(j)}.`);
      partes.push(o.grupo === 'lifestyle' && /hand/.test(c.txt(j)) ? REALISMO.pessoa : REALISMO.produto);
    }
    if (o.extra && o.extra.trim()) partes.push(o.extra.trim());
    return partes.join(' ');
  }

  // descobre o tipo pelo nome da joia
  function tipoPeloNome(nome) {
    const t = (nome || '').toLowerCase();
    if (t.includes('brinco')) return 'brinco';
    if (t.includes('anel')) return 'anel';
    if (t.includes('pulseira') || t.includes('tornozeleira')) return 'pulseira';
    if (t.includes('kit') || t.includes('conjunto')) return 'conjunto';
    return 'colar';
  }

  window.ESTUDIO = { TIPOS, METAIS, PELES, ROUPAS, CENAS, montar, tipoPeloNome };
})();
