// Gera ROTEIROS-FLOW.md, roteiros-flow.pdf e as cartelas finais (cartelas/*.png).
// Uso: node gerar.cjs   (precisa do Playwright)
const fs = require('fs');
const path = require('path');
const AQUI = __dirname;

const SEM_TEXTO = 'Sem legenda e sem texto na tela.';

// Continuação: o Extend do Flow usa os últimos quadros do clipe anterior.
const continua = (quem, joia) => `Continuação do mesmo plano: ${quem}. ${joia}`;

const CRIATIVOS = [
  {
    nome: 'Se você é de Deus',
    produto: 'Colar Pentecostes · R$ 129,90',
    publico: 'Público frio: mulheres de 25 a 55 anos, católicas e evangélicas, interessadas em fé, Bíblia e joias.',
    porque: [
      'O gancho faz a pessoa se reconhecer nos 2 primeiros segundos ("se você é de Deus").',
      'Mostra a joia de perto, brilhando e no tamanho real, que é o que convence a comprar pela internet.',
      'As 3 garantias (antialérgico, 2 anos, envio em 1 dia útil) tiram o medo de comprar de uma loja nova.',
    ],
    refs: ['1-colar-pentecostes-produto.jpg', '1-colar-pentecostes-na-modelo.jpg'],
    fotoBase: `Foto vertical 9:16 sem retoque, tirada com a câmera principal do celular, não é ensaio. Mulher brasileira de uns 30 anos, pele morena clara com poros, algumas sardas e textura natural, maquiagem leve, cabelo castanho preso num coque solto com fios soltos, blusa preta com decote em V. Ela está no quarto, perto da janela, no fim da tarde, segurando o pingente entre o polegar e o indicador, um pouco afastado do peito, e olha para a câmera com meio sorriso. O colar é exatamente o das imagens de referência, o Colar Pentecostes: pomba do Espírito Santo de asas abertas em banho de ouro 24k, com pontinhos de zircônia nas penas, corrente dourada fina, no mesmo tamanho da foto em que ele está sendo usado. Fundo: quarto real, cama com manta, desfocado. Luz natural da janela, leve granulação de celular, sem filtro de beleza, sem texto.`,
    bloco: `Vídeo vertical 9:16, estilo UGC gravado com celular na mão, luz natural do fim da tarde, tom caseiro e realista, sem aparência de comercial. Mulher brasileira de uns 30 anos, pele morena clara com poros e textura natural, cabelo castanho preso num coque solto com fios soltos, blusa preta com decote em V, no quarto, perto da janela, com a cama e uma manta desfocadas ao fundo. Ela usa exatamente o colar das imagens de referência, o Colar Pentecostes: pomba do Espírito Santo de asas abertas em banho de ouro 24k, com pontinhos de zircônia nas penas, numa corrente dourada fina; pingente pequeno, do tamanho da unha do polegar, sempre igual à referência. Voz dela: feminina, uns 30 anos, calorosa e confiante, sotaque brasileiro, ritmo de conversa.`,
    cont: continua('a mesma mulher, a mesma roupa, o mesmo quarto, a mesma luz e a mesma voz (feminina, uns 30 anos, calorosa e confiante, sotaque brasileiro)', 'O Colar Pentecostes continua exatamente igual à referência, do mesmo tamanho.'),
    clipes: [
      `0 a 4 s: ela aproxima o pingente da câmera, olha direto para a lente e diz com energia: "Se você é de Deus, para tudo e olha isso aqui." 4 a 8 s: ela inclina o pingente devagar; a luz da janela passa pelas zircônias e elas brilham de verdade, sem faíscas artificiais; a câmera chega mais perto e o foco fica na pomba.`,
      `Ela solta o pingente no peito, olha para a câmera e diz: "É a pomba do Espírito Santo, banhada a ouro vinte e quatro quilates, com zircônia nas penas." Enquanto fala, ela passa a ponta do dedo pela corrente, que acompanha a respiração. No fim, ela sorri e levanta as sobrancelhas, como quem diz "viu?".`,
      `Ela põe a mão no peito, logo abaixo do pingente, chega um pouco mais perto da câmera e diz: "É antialérgico, tem dois anos de garantia e a gente posta em um dia útil. Toca no botão e garante o seu." No fim, ela aponta com o indicador para a parte de baixo da tela e sorri.`,
    ],
    inserts: [
      { refs: ['1-colar-pentecostes-produto.jpg', 'foto-base'], texto: `Vídeo vertical 9:16, 4 segundos, close macro gravado com celular. A pomba do Colar Pentecostes da referência, apoiada na pele do colo da mulher da outra imagem, gira um pouco entre os dedos dela; a luz da janela passa pelas zircônias e elas brilham de leve; foco raso, fundo desfocado. Mesmo formato, mesmas pedras e tamanho real (do tamanho da unha do polegar). Sem fala e sem música, só som ambiente baixo. Sem texto na tela.` },
      { refs: ['1-colar-pentecostes-produto.jpg', 'caixinha-egide.jpg'], texto: `Vídeo vertical 9:16, 4 segundos, gravado de cima com celular, luz natural. Mãos femininas com unhas naturais abrem devagar a caixinha da referência (tampa creme, base azul-marinho, logo dourado) sobre uma cama com manta bege; dentro está o Colar Pentecostes da outra referência, com a pomba no centro. Sem fala e sem música, só o som da caixa abrindo. Sem texto na tela.` },
    ],
    montagem: [
      ['0:00–0:08', 'Clipe 1', '0:00–0:03 "SE VOCÊ É DE DEUS 🙏"'],
      ['0:08–0:16', 'Clipe 2, com o insert 1 por cima de 0:11 a 0:14 (o áudio do clipe 2 continua)', '0:09 "Banho de ouro 24k ✨"'],
      ['0:16–0:24', 'Clipe 3, com o insert 2 por cima de 0:16 a 0:18', '0:17 "Antialérgico · 2 anos de garantia · envio em 1 dia útil" · 0:21 "Colar Pentecostes · R$ 129,90"'],
      ['0:24–0:27', 'Cartela final 1', '(já vem pronta)'],
    ],
    ganchos: { tipo: 'troque só a fala do clipe 1', lista: ['"Olha o que acontece quando a luz bate nessa pomba."', '"Essa pomba tem um significado que muita gente esquece."'] },
    anuncio: {
      texto: 'Se você é de Deus, essa pomba é pra você 🕊️\n\nColar Pentecostes: a pomba do Espírito Santo em banho de ouro 24k, com zircônias nas penas.\n\n✔ Antialérgico\n✔ 2 anos de garantia\n✔ Envio em até 1 dia útil\n\n👇 Toque em Comprar agora',
      titulo: 'Colar Pentecostes · R$ 129,90',
      descricao: 'Frete grátis acima de R$ 250',
    },
    cartela: 'cartela-1-colar-pentecostes.png',
  },
  {
    nome: 'Quando a mãe abre esse presente',
    produto: 'Kit Fé Completa · R$ 169,90 (separadas: R$ 229,70)',
    publico: 'Quem compra presente: filhos e filhas de 22 a 45 anos, para aniversário, madrinha, avó e o Dia das Mães quando chegar. Funciona bem também com quem já visitou o site.',
    porque: [
      'A emoção da mãe no primeiro segundo prende quem está rolando o feed.',
      'Mostra as 3 peças e a caixinha, então a pessoa entende que é um presente completo e pronto.',
      'A comparação de preço (separadas R$ 229,70, no kit R$ 169,90) dá o motivo para comprar agora.',
    ],
    refs: ['2-kit-fe-completa-produto.jpg', '2-kit-fe-completa-nas-modelos.jpg', 'caixinha-egide.jpg'],
    fotoBase: `Foto vertical 9:16 sem retoque, tirada com celular, não é ensaio. Cozinha de uma casa brasileira simples, luz natural da tarde. Uma mãe brasileira de uns 55 anos, pele morena, cabelo curto grisalho, blusa florida, sentada à mesa da cozinha, segura com as duas mãos a caixinha fechada da imagem de referência (tampa creme, base azul-marinho, logo dourado) e olha para ela surpresa, com um sorriso começando. Ao lado, em pé, a filha de uns 25 anos, pele morena clara, cabelo preto liso preso, camiseta cinza, olha para a mãe com expectativa. Pele com poros e rugas naturais, sem filtro de beleza, leve granulação de celular, sem texto.`,
    bloco: `Vídeo vertical 9:16, estilo UGC gravado com celular por alguém da família, luz natural da tarde, tom caseiro e realista, sem aparência de comercial. Cozinha de uma casa brasileira simples, com azulejo branco, pano de prato e uma garrafa de café na pia. A mãe: brasileira de uns 55 anos, pele morena, cabelo curto grisalho, blusa florida. A filha: uns 25 anos, pele morena clara, cabelo preto liso preso, camiseta cinza. As joias e a caixa são exatamente as das imagens de referência: o Kit Fé Completa da Égide, com um colar de pomba de asas cravejadas de zircônias, uma pulseira fina com um coração no centro e duas perolinhas, e um par de brincos de cruz formada pela palavra Jesus em letra cursiva, tudo em banho de ouro 24k e no tamanho real, dentro da caixinha quadrada de tampa creme, base azul-marinho e logo dourado. Voz da filha: feminina, uns 25 anos, alegre e natural, sotaque brasileiro. Voz da mãe: feminina, uns 55 anos, emocionada, sotaque brasileiro.`,
    cont: continua('a mesma mãe, a mesma filha, a mesma cozinha, a mesma luz e as mesmas vozes', 'As joias e a caixa continuam exatamente iguais às referências, no tamanho real.'),
    clipes: [
      `0 a 2 s: a mãe já está levantando a tampa da caixinha. 2 a 5 s: ela vê as joias, leva a mão à boca, os olhos enchem de lágrimas, e diz com a voz embargada: "Filha... você não existe." 5 a 8 s: a filha ri baixinho e abraça a mãe de lado; a câmera treme um pouco, como num vídeo de família.`,
      `A filha tira o colar da caixinha e fecha no pescoço da mãe; a mãe segura o pingente e olha para ele, emocionada. A filha vira o rosto para a câmera e diz: "Colar, pulseira e brinco, banhados a ouro vinte e quatro quilates. Olha a carinha dela."`,
      `A mãe coloca a pulseira e mostra o pulso para a câmera, sorrindo. A filha chega mais perto da câmera e diz: "E no kit sai quase sessenta reais mais barato do que comprar separado. Toca no botão e garante o seu." No fim, a mãe manda um beijo para a câmera.`,
    ],
    inserts: [
      { refs: ['2-kit-fe-completa-produto.jpg', 'caixinha-egide.jpg'], texto: `Vídeo vertical 9:16, 4 segundos, gravado de cima com celular, luz natural. A caixinha da referência aberta sobre a mesa de madeira da cozinha, com as três joias do kit da outra referência arrumadas dentro: o colar de pomba, a pulseira com coração e os brincos de cruz escrita Jesus. A câmera desce devagar até as joias, que brilham de leve. Joias iguais às referências e no tamanho real. Sem fala e sem música, só som ambiente baixo. Sem texto na tela.` },
      { refs: ['2-kit-fe-completa-nas-modelos.jpg', 'foto-base'], texto: `Vídeo vertical 9:16, 4 segundos, close gravado com celular. O pulso da mãe da outra imagem com a pulseira fina de coração do kit da referência; ela gira o pulso devagar e depois toca no brinco de cruz da orelha. Joias iguais às referências e no tamanho real. Sem fala e sem música. Sem texto na tela.` },
    ],
    montagem: [
      ['0:00–0:08', 'Clipe 1', '0:00–0:03 "Quando a mãe abre esse presente… 🥹"'],
      ['0:08–0:16', 'Clipe 2, com o insert 1 por cima de 0:08 a 0:11 (o áudio do clipe 2 continua)', '0:12 "Colar + pulseira + brinco"'],
      ['0:16–0:24', 'Clipe 3, com o insert 2 por cima de 0:16 a 0:19', '0:18 "Separadas: R$ 229,70 → No kit: R$ 169,90"'],
      ['0:24–0:27', 'Cartela final 2', '(já vem pronta)'],
    ],
    ganchos: { tipo: 'aqui o gancho é a reação da mãe; troque só o texto na tela dos 3 primeiros segundos', lista: ['"O presente que ela vai usar todo dia 💛"', '"Presente pra mãe que não fica na gaveta"'] },
    anuncio: {
      texto: 'O presente que ela vai usar todo dia 💛\n\nKit Fé Completa: colar Sopro de Luz, pulseira Sim de Maria e brinco Emanuel, banhados a ouro 24k, na caixinha da Égide.\n\nSeparadas: R$ 229,70\nNo kit: R$ 169,90 (você economiza R$ 59,80)\n\n✔ Antialérgico ✔ 2 anos de garantia ✔ Envio em até 1 dia útil\n👇 Toque em Comprar agora',
      titulo: 'Kit Fé Completa · R$ 169,90',
      descricao: 'Economize R$ 59,80 no kit',
    },
    cartela: 'cartela-2-kit-fe-completa.png',
  },
  {
    nome: '3 coisas antes de comprar',
    produto: 'Colar Sopro de Luz · R$ 99,90 (dourado ou prateado; leve 2 por R$ 159,90)',
    publico: 'Público frio e quem já interagiu com a página. É o melhor para quem tem medo de comprar joia pela internet.',
    porque: [
      'O formato de lista ("3 coisas") cria curiosidade: a pessoa fica até ouvir o terceiro item.',
      'Responde às dúvidas de quem compra semijoia: o banho, a alergia, a garantia e o preço.',
      'Menos de R$ 100 é uma compra de impulso, e o "leve 2" aumenta o valor de cada pedido.',
    ],
    refs: ['3-colar-sopro-de-luz-dourado-produto.jpg', '3-colar-sopro-de-luz-na-modelo.jpg', 'caixinha-egide.jpg'],
    fotoBase: `Foto vertical 9:16 sem retoque, tirada com celular apoiado na mesa, não é ensaio. Mulher brasileira de uns 27 anos, pele parda com poros e textura natural, cabelo cacheado volumoso solto, camiseta branca, sentada a uma mesa de madeira perto da janela, luz da manhã. Ela segura o colar das imagens de referência pendurado entre os dedos, na altura do rosto, e olha para a câmera com meio sorriso, como quem vai contar um segredo. O colar é exatamente o Colar Sopro de Luz dourado: pomba do Espírito Santo com as asas cravejadas de zircônias, banho de ouro 24k, corrente dourada fina, no tamanho real da foto em que ele está sendo usado. Na mesa, uma xícara de café e a caixinha aberta da referência (tampa creme, base azul-marinho). Sem filtro de beleza, leve granulação de celular, sem texto.`,
    bloco: `Vídeo vertical 9:16, estilo UGC gravado com celular apoiado na mesa, luz natural da manhã, tom caseiro e realista, sem aparência de comercial. Mulher brasileira de uns 27 anos, pele parda com poros e textura natural, cabelo cacheado volumoso solto, camiseta branca, sentada a uma mesa de madeira perto da janela, com uma xícara de café e a caixinha da Égide aberta ao lado. A joia é exatamente a das imagens de referência: o Colar Sopro de Luz dourado, uma pomba do Espírito Santo com as asas cravejadas de zircônias, em banho de ouro 24k, numa corrente dourada fina; pingente pequeno, do tamanho da unha do polegar, sempre igual à referência. Voz dela: feminina, uns 27 anos, simpática e direta, sotaque brasileiro, como quem dá uma dica para uma amiga.`,
    cont: continua('a mesma mulher, a mesma roupa, a mesma mesa, a mesma luz e a mesma voz (feminina, uns 27 anos, simpática e direta, sotaque brasileiro)', 'O Colar Sopro de Luz continua exatamente igual à referência, do mesmo tamanho.'),
    clipes: [
      `Ela balança o colar de leve entre os dedos, olha para a câmera e diz: "Antes de comprar qualquer colar de fé, confere três coisas. A primeira é o banho." No fim, ela aproxima o pingente da câmera e a luz da janela faz as zircônias brilharem.`,
      `Ela aponta para a pomba com a outra mão e diz: "Esse é banho de ouro vinte e quatro quilates, antialérgico. A segunda é a garantia: esse tem dois anos." Quando fala "dois anos", ela levanta dois dedos.`,
      `Ela encosta o colar no peito, segurando a corrente atrás do pescoço com as duas mãos, sorri e diz: "E a terceira é o preço: menos de cem reais. Toca no botão e escolhe o seu." No fim, ela pisca para a câmera.`,
    ],
    inserts: [
      { refs: ['3-colar-sopro-de-luz-dourado-produto.jpg', 'foto-base'], texto: `Vídeo vertical 9:16, 4 segundos, close macro gravado com celular. A pomba do Colar Sopro de Luz da referência, apoiada na palma da mão da mulher da outra imagem; ela inclina a mão devagar e as zircônias das asas brilham na luz da janela; foco raso. Mesmo formato, mesmas pedras e tamanho real. Sem fala e sem música, só som ambiente baixo. Sem texto na tela.` },
      { refs: ['3-colar-sopro-de-luz-dourado-produto.jpg', '3-colar-sopro-de-luz-prateado-produto.jpg'], texto: `Vídeo vertical 9:16, 4 segundos, gravado de cima com celular, luz natural da manhã. Os dois colares das referências, o dourado e o prateado, lado a lado sobre uma mesa de madeira, com as correntes formando curvas; uma mão feminina coloca o prateado ao lado do dourado. Iguais às referências, mesmo formato e tamanho real. Sem fala e sem música. Sem texto na tela.` },
    ],
    montagem: [
      ['0:00–0:08', 'Clipe 1', '0:00–0:03 "3 coisas antes de comprar um colar de fé ☝️" · 0:05 "1. O banho"'],
      ['0:08–0:16', 'Clipe 2, com o insert 1 por cima de 0:09 a 0:12 (o áudio do clipe 2 continua)', '0:09 "Ouro 24k · antialérgico" · 0:12 "2. Garantia de 2 anos"'],
      ['0:16–0:24', 'Clipe 3, com o insert 2 por cima de 0:19 a 0:22', '0:16 "3. Menos de R$ 100" · 0:19 "Dourado ou prateado · R$ 99,90"'],
      ['0:24–0:27', 'Cartela final 3', '(já vem pronta)'],
    ],
    ganchos: { tipo: 'troque só a fala do clipe 1', lista: ['"Vai dar um colar de presente? Confere isso antes."', '"Pouca gente confere isso antes de comprar um colar."'] },
    anuncio: {
      texto: '3 coisas antes de comprar um colar de fé ☝️\n\n1. O banho: ouro 24k e antialérgico\n2. A garantia: 2 anos\n3. O preço: R$ 99,90\n\nColar Sopro de Luz, dourado ou prateado.\nUm pra você e outro pra presentear? Leve 2 por R$ 159,90.\n\n👇 Toque em Comprar agora',
      titulo: 'Colar Sopro de Luz · R$ 99,90',
      descricao: 'Envio em até 1 dia útil',
    },
    cartela: 'cartela-3-colar-sopro-de-luz.png',
  },
];

const PASSOS = [
  ['Foto-base', 'No Flow, crie uma imagem (Nano Banana) com o prompt "foto-base" e as fotos de referência. Confira a joia: formato, pedras e tamanho. Essa foto garante o mesmo rosto, a mesma roupa e a mesma joia nos 3 clipes.'],
  ['Clipe 1', 'Use "Frames to Video" (quadros para vídeo) com a foto-base como quadro inicial e cole o prompt do clipe 1.'],
  ['Clipe 2', 'Abra o clipe 1, escolha "Extend" (estender) e cole o prompt do clipe 2. O Extend parte dos últimos quadros do clipe 1 e continua a mesma cena, sem pulo.'],
  ['Clipe 3', 'Faça "Extend" no clipe 2 com o prompt do clipe 3.'],
  ['Inserts', 'São os cortes de detalhe, sem fala. Use "Ingredients to Video" (ingredientes para vídeo) com as imagens indicadas; o Flow aceita até 3.'],
  ['Montagem', 'Baixe tudo e monte no CapCut seguindo a tabela de cada criativo: clipes em sequência, inserts por cima, textos, legenda automática, música baixa e a cartela final.'],
];

const REGRAS = [
  'O bloco que descreve a pessoa, a roupa, o lugar, a joia e a voz é o mesmo em todos os prompts do criativo. Não mude nada nele.',
  'Fala curta: até umas 20 palavras por clipe. Números escritos por extenso ("vinte e quatro quilates") para a IA falar certo.',
  'Se a voz mudar de um clipe para o outro, gere esse clipe de novo. A saída à prova de erro é gravar a fala com a sua voz por cima dos clipes.',
  'Gere 2 ou 3 versões de cada clipe e confira a joia, as mãos e a boca acompanhando a fala.',
  'Preço e textos só no CapCut: a IA erra números e acentos.',
  'Se o Extend não aparecer no seu plano, tire um print do último quadro do clipe anterior e use como quadro inicial em "Frames to Video".',
];

const META = [
  'Uma campanha de Vendas, um conjunto de anúncios com os 3 criativos juntos, público aberto (Brasil, mulheres de 25 a 55 anos) e R$ 30 a R$ 50 por dia.',
  'Espere 3 a 4 dias, ou uns R$ 150 gastos, antes de decidir.',
  'Olhe 3 números: quantos assistem os 3 primeiros segundos (acima de 25% é bom), o clique no link (acima de 1% é bom) e o custo por compra, que é o que manda.',
  'O que tiver o menor custo por compra fica e ganha 20% a mais de verba a cada 2 ou 3 dias. Nos outros, troque só o gancho (as falas alternativas) e suba de novo.',
];

const CUIDADO = [
  'As pessoas dos vídeos são criadas por IA e só apresentam a joia: ninguém diz que comprou. A cena da mãe é encenada. Mantenha assim, porque o CONAR exige que depoimentos sejam verdadeiros.',
  'No Meta Ads, marque a opção de conteúdo feito com IA quando ela aparecer.',
  'Se a sua caixinha real for diferente da foto caixinha-egide.jpg, suba uma foto da sua no lugar.',
  'Os preços são os do site em 30/12/2026. Se mudarem, troque na cartela e no texto do anúncio.',
];

const promptClipe = (c, i) => (i === 0 ? `${c.bloco} ${c.clipes[0]} ${SEM_TEXTO}` : `${c.cont} ${c.clipes[i]} ${SEM_TEXTO}`);
const nomeRef = (r) => (r === 'foto-base' ? 'a foto-base que você criou' : r);

// ---------- Markdown ----------
function md() {
  let s = `# Égide · 3 criativos de venda para o Google Flow\n\n`;
  s += `O Flow faz clipes de uns 8 a 10 segundos, pouco para convencer. Por isso cada criativo tem **3 clipes encadeados com o "Extend"**, mais 2 cortes de detalhe, e fecha com uma cartela de preço: **uns 27 segundos** no total.\n\n`;
  s += `A estrutura dos 3 é a mesma: **gancho** (0 a 3 s) → **demonstração** da joia → **garantias** → **oferta e botão**. A imagem muda a cada 2 a 4 segundos para segurar a atenção.\n\n`;
  s += `## Como fazer a continuação no Flow\n\n`;
  PASSOS.forEach(([t, d], i) => { s += `${i + 1}. **${t}.** ${d}\n`; });
  s += `\n## Regras que fazem funcionar\n\n`;
  REGRAS.forEach((r) => { s += `- ${r}\n`; });
  CRIATIVOS.forEach((c, k) => {
    s += `\n---\n\n## Criativo ${k + 1} · "${c.nome}"\n\n**${c.produto}**\n\n**Para quem:** ${c.publico}\n\n**Por que vende:**\n`;
    c.porque.forEach((p) => { s += `- ${p}\n`; });
    s += `\n**Fotos para subir:** ${c.refs.map((r) => `[\`${r}\`](referencias/${r})`).join(' + ')}\n\n`;
    s += `### Passo 1 · Foto-base (imagem no Flow, com as fotos acima)\n\n\`\`\`\n${c.fotoBase}\n\`\`\`\n`;
    ['Clipe 1 · gancho (Frames to Video, com a foto-base)', 'Clipe 2 · demonstração (Extend do clipe 1)', 'Clipe 3 · garantias e botão (Extend do clipe 2)'].forEach((t, i) => {
      s += `\n### ${t}\n\n\`\`\`\n${promptClipe(c, i)}\n\`\`\`\n`;
    });
    c.inserts.forEach((ins, i) => {
      s += `\n### Insert ${i + 1} · sem fala (Ingredients to Video: ${ins.refs.map(nomeRef).join(' + ')})\n\n\`\`\`\n${ins.texto}\n\`\`\`\n`;
    });
    s += `\n### Montagem no CapCut (uns 27 s)\n\n| Tempo | O que entra | Texto na tela |\n|---|---|---|\n`;
    c.montagem.forEach(([a, b, d]) => { s += `| ${a} | ${b} | ${d} |\n`; });
    s += `\nLigue a legenda automática nas falas e ponha uma música instrumental baixinha.\n\n`;
    s += `**Ganchos para testar** (${c.ganchos.tipo}): ${c.ganchos.lista.join(' · ')}\n\n`;
    s += `### Texto do anúncio\n\n\`\`\`\n${c.anuncio.texto}\n\`\`\`\n\n**Título:** ${c.anuncio.titulo} · **Descrição:** ${c.anuncio.descricao}\n\n`;
    s += `**Cartela final:** [\`cartelas/${c.cartela}\`](cartelas/${c.cartela})\n`;
  });
  s += `\n---\n\n## Como subir no Meta Ads e achar o vencedor\n\n`;
  META.forEach((m) => { s += `- ${m}\n`; });
  s += `\n## Cuidado\n\n`;
  CUIDADO.forEach((m) => { s += `- ${m}\n`; });
  return s;
}

// ---------- PDF ----------
function html() {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const F = '../egide-posts/assets/fontes/';
  const caixa = (titulo, texto, sub = '') => `<div class="bloco"><div class="rot">${titulo}${sub ? `<span>${sub}</span>` : ''}</div><div class="prompt">${esc(texto)}</div></div>`;
  const miniRef = (r) => (r === 'foto-base' ? `<figure class="fb"><div>foto-base</div><figcaption>a que você criou</figcaption></figure>` : `<figure><img src="referencias/${r}"><figcaption>${r}</figcaption></figure>`);
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{font-family:Cormorant;font-weight:600;src:url(${F}cormorant-latin-600-normal.woff2)}
@font-face{font-family:Cormorant;font-weight:600;font-style:italic;src:url(${F}cormorant-latin-600-italic.woff2)}
@font-face{font-family:Jost;font-weight:400;src:url(${F}jost-latin-400-normal.woff2)}
@font-face{font-family:Jost;font-weight:500;src:url(${F}jost-latin-500-normal.woff2)}
@font-face{font-family:Jost;font-weight:600;src:url(${F}jost-latin-600-normal.woff2)}
*{box-sizing:border-box}body{margin:0;font:400 10pt/1.5 Jost,sans-serif;color:#0E1A2B}
.capa{background:#0E1A2B;color:#FBF7EF;border-radius:14px;padding:22px 26px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:20px}
.capa h1{margin:0;font:600 25pt/1.05 Cormorant}.capa h1 em{color:#E9C987}.capa p{margin:8px 0 0;font-size:9.5pt;color:rgba(251,247,239,.82)}.capa img{height:52px}
h2{font:600 16pt/1.1 Cormorant;margin:14px 0 6px}
ol,ul{margin:0;padding-left:18px}li{margin:3px 0}
.quebra{break-before:page}
.criativo-topo{background:#F3EADB;border-radius:12px;padding:14px 18px;margin-bottom:10px;display:flex;gap:16px;align-items:center}
.criativo-topo .txt{flex:1}.criativo-topo h2{margin:0;font-size:20pt}.criativo-topo h2 b{color:#A8792F;font-style:italic;margin-right:8px}
.criativo-topo .prod{font:600 10.5pt/1.3 Jost;color:#7A5619;margin-top:4px}
.criativo-topo img{width:92px;height:164px;object-fit:cover;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.2)}
.dupla{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:8px 0}
.dupla h4{margin:0 0 3px;font:600 9pt/1.2 Jost;letter-spacing:.08em;text-transform:uppercase;color:#7A5619}
.refs{display:flex;gap:8px;align-items:flex-end;margin:8px 0}
.refs figure{margin:0;width:78px}.refs img{width:78px;height:78px;object-fit:cover;border-radius:8px;border:1px solid #E3D6BF;display:block}
.refs .fb div{width:78px;height:78px;border-radius:8px;border:1.5px dashed #A8792F;display:grid;place-items:center;font:600 8pt Jost;color:#7A5619}
.refs figcaption{font-size:6.3pt;line-height:1.25;color:#555;margin-top:3px;word-break:break-all}
.refs .rot2{font:600 8.5pt/1.3 Jost;width:64px;align-self:center}
.bloco{break-inside:avoid;margin:8px 0}
.rot{font:600 9.5pt/1.2 Jost;margin-bottom:4px;color:#0E1A2B}.rot span{font-weight:400;color:#7A5619;margin-left:6px}
.prompt{background:#F6F0E4;border-left:3px solid #A8792F;border-radius:6px;padding:8px 11px;font-size:8.9pt;line-height:1.48;white-space:pre-wrap}
table{width:100%;border-collapse:collapse;font-size:8.8pt;margin:6px 0;break-inside:avoid}
th{background:#0E1A2B;color:#FBF7EF;font:500 8.4pt Jost;text-align:left;padding:5px 7px}
td{border-bottom:1px solid #E3D6BF;padding:5px 7px;vertical-align:top}td:first-child{white-space:nowrap;font-weight:600}
.nota{font-size:8.8pt;color:#333}
</style></head><body>
<div class="capa"><div><h1>3 criativos de venda para o <em>Google Flow</em></h1><p>Cada criativo tem 3 clipes encadeados com o Extend, 2 cortes de detalhe e a cartela de preço: uns 27 segundos, com gancho, demonstração, garantias e oferta.</p></div><img src="../egide-marca/egide-logo-horizontal-clara.svg"></div>
<h2>Como fazer a continuação no Flow</h2><ol>${PASSOS.map(([t, d]) => `<li><b>${t}.</b> ${esc(d)}</li>`).join('')}</ol>
<h2>Regras que fazem funcionar</h2><ul>${REGRAS.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
<h2>Como subir no Meta Ads e achar o vencedor</h2><ul>${META.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
<h2>Cuidado</h2><ul>${CUIDADO.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
${CRIATIVOS.map((c, k) => `<div class="quebra"></div>
<div class="criativo-topo"><div class="txt"><h2><b>${k + 1}</b>"${esc(c.nome)}"</h2><div class="prod">${esc(c.produto)}</div>
<div class="refs"><span class="rot2">Fotos para subir:</span>${c.refs.map(miniRef).join('')}</div></div><img src="cartelas/${c.cartela}"></div>
<div class="dupla"><div><h4>Para quem</h4><div class="nota">${esc(c.publico)}</div></div><div><h4>Por que vende</h4><ul class="nota">${c.porque.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></div>
${caixa('Passo 1 · Foto-base', c.fotoBase, 'imagem no Flow, com as fotos acima')}
${caixa('Clipe 1 · gancho', promptClipe(c, 0), 'Frames to Video, com a foto-base')}
${caixa('Clipe 2 · demonstração', promptClipe(c, 1), 'Extend do clipe 1')}
${caixa('Clipe 3 · garantias e botão', promptClipe(c, 2), 'Extend do clipe 2')}
${c.inserts.map((ins, i) => `<div class="bloco"><div class="rot">Insert ${i + 1} · sem fala<span>Ingredients to Video</span></div><div class="refs">${ins.refs.map(miniRef).join('')}</div><div class="prompt">${esc(ins.texto)}</div></div>`).join('')}
<div class="bloco"><div class="rot">Montagem no CapCut (uns 27 s)</div><table><tr><th>Tempo</th><th>O que entra</th><th>Texto na tela</th></tr>${c.montagem.map(([a, b, d]) => `<tr><td>${a}</td><td>${esc(b)}</td><td>${esc(d)}</td></tr>`).join('')}</table>
<div class="nota">Ligue a legenda automática nas falas e ponha uma música instrumental baixinha. <b>Ganchos para testar</b> (${esc(c.ganchos.tipo)}): ${c.ganchos.lista.map(esc).join(' · ')}</div></div>
<div class="bloco"><div class="rot">Texto do anúncio<span>Título: ${esc(c.anuncio.titulo)} · Descrição: ${esc(c.anuncio.descricao)}</span></div><div class="prompt">${esc(c.anuncio.texto)}</div></div>`).join('')}
</body></html>`;
}

(async () => {
  for (const c of CRIATIVOS) for (const r of [...c.refs, ...c.inserts.flatMap((i) => i.refs)]) {
    if (r !== 'foto-base' && !fs.existsSync(path.join(AQUI, 'referencias', r))) throw new Error('falta ' + r);
  }
  fs.writeFileSync(path.join(AQUI, 'ROTEIROS-FLOW.md'), md());
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  // cartelas
  const pc = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await pc.goto('file://' + path.join(AQUI, 'cartelas.html'));
  await pc.evaluate(() => document.fonts.ready);
  await pc.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  fs.mkdirSync(path.join(AQUI, 'cartelas'), { recursive: true });
  for (const id of await pc.$$eval('.arte', (els) => els.map((e) => e.id))) {
    await (await pc.$('#' + id)).screenshot({ path: path.join(AQUI, 'cartelas', id + '.png') });
  }
  // pdf
  const arq = path.join(AQUI, '.roteiros.html');
  fs.writeFileSync(arq, html());
  const pg = await b.newPage();
  await pg.goto('file://' + arq);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  await pg.pdf({ path: path.join(AQUI, 'roteiros-flow.pdf'), format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } });
  await b.close();
  fs.unlinkSync(arq);
  console.log('ROTEIROS-FLOW.md, roteiros-flow.pdf e cartelas/ gerados');
})().catch((e) => { console.error(e); process.exit(1); });
